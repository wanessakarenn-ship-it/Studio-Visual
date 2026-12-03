from alembic import op
revision = "0002_revision_concurrency"
down_revision = "0001_foundation"
branch_labels = None
depends_on = None

def upgrade():
    op.execute("""
    ALTER TABLE content_revisions ADD COLUMN revision_no bigint GENERATED ALWAYS AS IDENTITY;
    CREATE UNIQUE INDEX revision_sequence ON content_revisions(revision_no);
    CREATE INDEX revision_latest ON content_revisions(organization_id,content_id,revision_no DESC);
    CREATE POLICY tenant_update ON content_items FOR UPDATE
    USING (organization_id = nullif(current_setting('app.organization_id',true),'')::uuid AND EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id=content_items.organization_id AND m.user_id=nullif(current_setting('app.user_id',true),'')::uuid AND m.role IN ('owner','admin','editor')))
    WITH CHECK (organization_id = nullif(current_setting('app.organization_id',true),'')::uuid AND EXISTS (SELECT 1 FROM organization_members m WHERE m.organization_id=content_items.organization_id AND m.user_id=nullif(current_setting('app.user_id',true),'')::uuid AND m.role IN ('owner','admin','editor')));
    """)

def downgrade():
    op.execute("DROP POLICY tenant_update ON content_items")
    op.execute("DROP INDEX revision_latest")
    op.execute("DROP INDEX revision_sequence")
    op.execute("ALTER TABLE content_revisions DROP COLUMN revision_no")
